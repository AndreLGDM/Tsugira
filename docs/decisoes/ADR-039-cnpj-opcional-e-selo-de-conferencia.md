# ADR-039 — CNPJ opcional da organização e selo de conferência, na fatia 6

**Situação:** aceito (encaixe no backlog); regras finais na abertura da fatia 6. **Data:** 2026-12-04.

**Contexto.** O usuário propôs CNPJ opcional no cadastro de organização, com selo público só depois
de o ADMIN conferir o número na Receita (cenários em [`cenarios/cnpj.md`](../cenarios/cnpj.md)).
A ideia reverte a P-4 (a organização não informava CNPJ) e toca três fluxos já entregues
(cadastro, perfil, aprovação) e as telas de oportunidade da fatia 4.

**Decisão.** Entra como item da **fatia 6**, não num PR pequeno logo após a fatia 4: são uma
migração, cerca de 7 DTOs, 6 a 7 telas, 8 sequências e 11 RS; antes da fatia 5 atrasaria a
inscrição, que é essencial, contra a meta de 07/12. Corte mínimo se o prazo apertar: campo
opcional com dígito verificador (inclusive o formato alfanumérico), conferência na janela de
aprovação e selo só no detalhe da oportunidade.

**Consequências.** A P-4, o RF-08 / CA-15 e o UC-26 mudam junto. As cinco perguntas de
`cenarios/cnpj.md` (texto do selo, unicidade, exposição do número, página pública, BrasilAPI) são
respondidas pelo usuário na abertura da fatia 6. A consulta automática pela BrasilAPI fica para
depois, com ADR próprio.

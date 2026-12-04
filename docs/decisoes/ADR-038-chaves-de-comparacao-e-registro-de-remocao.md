# ADR-038 — Chaves de comparação e registro de remoção da oportunidade

**Situação:** proposto no contrato da fatia 4 (2026-12-03); vale com a aprovação do PR.

**Contexto.** RS-16, RS-35, RS-48 e RS-50 pedem uma função só de normalização, título único entre as oportunidades não removidas de cada organização, nome de organização comparado pela chave dos dois lados e um registro de cada remoção. O MySQL 8 não tem índice parcial nem a decomposição NFD do Java.

**Decisão.**
1. A normalização e as duas chaves ficam em `TextoNormalizado`, no pacote `service`; `CategoriaService` perde `normalizarNome` e `chaveDe`. No frontend, `src/normalizarTexto.js`.
2. Título: `oportunidade.chave_titulo`, gravada pela aplicação, e a coluna gerada `chave_ativa = IF(removida, NULL, chave_titulo)`, com `UNIQUE (organizacao_id, chave_ativa)`. O service reconhece a recusa pelo nome da restrição.
3. Nome da organização: sem coluna. A chave é calculada na hora, no service, sobre `findByIdNotOrderByIdAsc`. Assim as linhas antigas não precisam de preenchimento.
4. `decisao_oportunidade` tem chave estrangeira para `oportunidade` (a linha nunca é apagada) e **não** tem para `usuario` (o autor pode excluir a conta).
5. (Rodada 1 do `/gate`.) `Oportunidade.versao` (`@Version`, coluna na `V3_1`), como na `Organizacao`: editar e remover gravam com `saveAndFlush`, e o service troca a falha de versão por 409 com texto próprio. O cliente não envia nem recebe a versão. A edição não desfaz mais uma remoção, e duas remoções simultâneas deixam um registro só, sem restrição única no histórico.

**Consequências.** A consulta de análise lê todas as organizações; serve a centenas, e passa a coluna se o volume crescer. A chave do título ocupa até 360 caracteres. O teste de "nome repetido pela chave" do RS-48 passa a ser de service.

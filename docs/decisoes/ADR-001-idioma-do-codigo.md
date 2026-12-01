# ADR-001 — Idioma dos identificadores no código

**Situação:** proposta na Fase 0; aguarda confirmação do usuário.

**Contexto.** A especificação permite código em inglês ou em português, desde que se escolha um e
se mantenha. As entidades, os perfis e os estados do domínio já foram definidos em português
(`Oportunidade`, `Inscrição`, `CIDADAO`, `PENDENTE`), e o avaliador é brasileiro.

**Decisão.** Termos do domínio em português, sem acentos nem cedilha (`Oportunidade`,
`Inscricao`, `dataNascimento`, `criar`, `listar`). Sufixos técnicos e palavras impostas pelas
ferramentas em inglês (`OportunidadeService`, `OportunidadeController`, `OportunidadeRequest`,
`findByCidade`). Rotas, tabelas e colunas seguem o mesmo critério (`/api/oportunidades`,
`data_nascimento`). Componentes genéricos de interface mantêm os nomes do edital (`Navbar`,
`Card`, `Modal`, `Footer`).

**Alternativas.** Tudo em inglês: criaria dois nomes para cada conceito do edital. Tudo em
português: impossível, porque o Spring Data e o React impõem palavras em inglês.

**Consequência.** Um único nome por conceito, do requisito ao banco, o que simplifica a matriz de
rastreabilidade. O `code-reviewer` reprova identificadores de domínio em inglês.

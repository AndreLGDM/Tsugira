# Cenários antecipados — CNPJ no cadastro de organização

> Ideia do usuário registrada em 2026-12-04, durante a fatia 4 (sem interrompê-la). Skill
> `antecipar-cenarios` rodada em seguida. Nada desta lista é implementado sem a decisão do usuário.
> Onde entra no backlog: ver o ADR-039.

## A ideia, como o usuário a descreveu

- Campo **opcional**, porque coletivos e grupos comunitários informais não têm CNPJ e não podem
  ser excluídos. Validar os dígitos verificadores e não permitir o mesmo CNPJ em duas organizações.
- Selo verde **"CNPJ verificado"**, com ícone e texto (nunca só cor, contraste AA), na página da
  organização e nas oportunidades dela.
- O selo só aparece quando o ADMIN, na aprovação, consulta o CNPJ na Receita e marca **"Conferi o
  CNPJ na Receita: ativo e com nome compatível"**. Essa marcação fica no histórico de decisão, com
  autor e data.
- CNPJ só informado, sem essa conferência, não gera selo nenhum.
- Na análise do ADMIN: CNPJ exibido com link para a consulta pública na Receita. Sem CNPJ, a tela
  indica que a análise deve ser mais cuidadosa.
- Pendência futura: verificação automática da situação cadastral via BrasilAPI (ativo e razão
  social compatível). Quando existir, pode conceder o mesmo selo.

## Riscos

A preencher com o resultado das três técnicas.
